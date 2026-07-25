import { Injectable } from "@nestjs/common";
import archiver from "archiver";
import { Response } from "express";
import { fromBuffer } from "pdf2pic";
import puppeteer, { Browser, LaunchOptions, PDFOptions, Page } from "puppeteer";

interface PdfGenerationOptions {
  browser?: Browser;
  html: string;
  pdfOptions?: PDFOptions;
  watermarkImageUrl?: string;
}

interface PdfToImageOptions {
  files: Array<string | Buffer>;
  res: Response;
  fileName?: string;
}

interface ImageData {
  buffer: Buffer;
  document: number;
  index: number;
}

@Injectable()
export class PdfHelper {
  private static readonly DEFAULT_PDF_OPTIONS: PDFOptions = {
    format: "A4",
    printBackground: true,
    timeout: 0,
  };

  private static readonly DEFAULT_IMAGE_OPTIONS = {
    format: "png",
    width: 1240,
    height: 1704,
    density: 300,
  };

  private static readonly BROWSER_LAUNCH_OPTIONS: LaunchOptions = {
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    timeout: 0,
    headless: "shell",
    executablePath: process.env.CHROME_PATH,
  };

  private static async createBrowser(): Promise<Browser> {
    console.log("Launching browser with options:", this.BROWSER_LAUNCH_OPTIONS);
    return puppeteer.launch(this.BROWSER_LAUNCH_OPTIONS);
  }

  private static async addWatermark(page: Page, watermarkImageUrl: string): Promise<void> {
    await page.evaluate((url) => {
      const div = document.createElement("div");
      div.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 10000;
        pointer-events: none;
        user-select: none;
        opacity: 0.1;
      `;
      div.innerHTML = `<img src="${url}" alt="Watermark" style="max-width: 300px; max-height: 300px;" />`;
      document.body.appendChild(div);
    }, watermarkImageUrl);
  }

  private static async calculateAutoHeight(page: Page, pdfOptions: PDFOptions): Promise<string> {
    const pageHeight = await page.evaluate(() => document.body.scrollHeight);
    const headerHeight = pdfOptions.margin?.top
      ? parseInt(pdfOptions.margin.top.toString().replace("px", ""), 10)
      : 0;
    const footerHeight = pdfOptions.margin?.bottom
      ? parseInt(pdfOptions.margin.bottom.toString().replace("px", ""), 10)
      : 0;
    return `${pageHeight + headerHeight + footerHeight}px`;
  }

  private static async injectPageCount(page: Page): Promise<void> {
    await page.evaluate(() => {
      const pageElement = document.getElementById("page");
      if (pageElement) {
        pageElement.innerHTML = `Sheet <span class="pageNumber"></span> of <span class="totalPages"></span>`;
      }
    });
  }

  static async pdf(options: PdfGenerationOptions): Promise<Buffer> {
    let browser: Browser | undefined;
    let page: Page | undefined;

    try {
      browser = options.browser || (await this.createBrowser());
      page = await browser.newPage();

      await page.setContent(options.html, {
        timeout: 0,
        waitUntil: ["networkidle0", "domcontentloaded"],
      });

      if (options.watermarkImageUrl) {
        await this.addWatermark(page, options.watermarkImageUrl);
      }

      if (options.pdfOptions?.height === "auto") {
        options.pdfOptions.height = await this.calculateAutoHeight(page, options.pdfOptions);
      }

      await this.injectPageCount(page);

      const pdf = await page.pdf({
        ...this.DEFAULT_PDF_OPTIONS,
        ...options.pdfOptions,
      });

      return Buffer.from(pdf);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(`Failed to generate PDF: ${error.message}`);
      }
      throw new Error("Failed to generate PDF: Unknown error");
    } finally {
      if (page) await page.close();
      if (!options.browser && browser) await browser.close();
    }
  }

  private static async getFileBuffer(file: string | Buffer): Promise<Buffer> {
    if (Buffer.isBuffer(file)) return file;
    const response = await fetch(file);
    return Buffer.from(await response.arrayBuffer());
  }

  private static async processPdfToImage(
    file: string | Buffer,
    documentIndex: number,
  ): Promise<ImageData[]> {
    const buffer = await this.getFileBuffer(file);
    const pdf2pic = fromBuffer(buffer, this.DEFAULT_IMAGE_OPTIONS);
    const values = await pdf2pic.bulk(-1, { responseType: "buffer" });
    return values.map((value, index) => ({
      buffer: value.buffer,
      document: documentIndex,
      index,
    }));
  }

  static async pdfToImage({ files, res, fileName = "file.zip" }: PdfToImageOptions): Promise<void> {
    const imageData: ImageData[] = [];

    for (const [documentIndex, file] of files.entries()) {
      const processedImages = await this.processPdfToImage(file, documentIndex);
      imageData.push(...processedImages);
    }

    if (imageData.length === 1) {
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Content-Disposition", 'attachment; filename="file.png"');
      res.send(imageData[0].buffer);
      return;
    }

    const archive = archiver("zip", { zlib: { level: 9 } });

    for (const file of imageData) {
      archive.append(file.buffer, {
        name: `file-${file.document + 1}-${file.index + 1}.png`,
      });
    }

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
    archive.pipe(res);
    await archive.finalize();
  }
}

import type { TOrder } from "@/types/order";

export interface InvoiceData {
  companyName: string;
  companyDetails: string;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  customerAddress: string;
  formattedDate: string;
  companyDetailsHtml: string;
  customerAddressHtml: string;
  invoiceItemsHtml: string;
  noteItemsHtml: string;
  totalQuantity: string;
  subTotal: string;
  deliveryCharge: string;
  grandTotal: string;
  shippingLabelDetails: string;
}

const DEFAULT_COMPANY_INFO = {
  name: "LIVING KITCHEN",
  details: `Sri Lanka
070 337 9190
livingkitchen.lk@gmail.com
https://www.instagram.com/living_kitchen`,
};

export function generateInvoiceData(order: TOrder): InvoiceData {
  const invoiceDate = new Date().toISOString().split("T")[0];
  const formattedDate = new Date().toLocaleDateString("en-GB");

  // Calculate totals
  const productSubTotal =
    order.products && order.products.length > 0
      ? order.products.reduce((sum, product) => {
          const quantity = Number(product.quantity) || 0;
          const unitPrice = Number(product.unitPriceAtSale) || 0;
          return sum + unitPrice * quantity;
        }, 0)
      : order.orderTotal
      ? Number(order.orderTotal) - (Number(order.deliveryCharge) || 0)
      : 0;

  const deliveryCharge = Number(order.deliveryCharge) || 0;
  const grandTotal = productSubTotal + deliveryCharge;

  // Generate company details HTML
  const companyDetailsHtml = DEFAULT_COMPANY_INFO.details
    .split("\n")
    .map((line) => `<p>${line}</p>`)
    .join("\n                            ");

  // Generate customer address HTML
  const customerAddressLines = [];
  if (order.customerAddress) customerAddressLines.push(order.customerAddress);
  if (order.customerPhone) customerAddressLines.push(order.customerPhone);
  if (order.customerCity) customerAddressLines.push(order.customerCity);
  if (order.customerState) customerAddressLines.push(order.customerState);
  if (order.customerZip) customerAddressLines.push(order.customerZip);
  if (order.customerCountry) customerAddressLines.push(order.customerCountry);

  const customerAddressHtml = customerAddressLines
    .map((line) => `<p>${line.replace(/\n/g, '<br>')}</p>`)
    .join("\n                        ");

  // Generate invoice items HTML for table
  const invoiceItemsHtml =
    order.products && order.products.length > 0
      ? order.products
          .map((product, index) => {
            const quantity = Number(product.quantity) || 0;
            const unitPrice = Number(product.unitPriceAtSale) || 0;
            const amount = unitPrice * quantity;
            const productNameHtml = product.internalCode
              ? `${product.name}<br><small style="color: #666;">${product.internalCode}</small>`
              : product.name;

            return `<tr>
                            <td class="text-center">${index + 1}</td>
                            <td>${productNameHtml}</td>
                            <td class="text-center">${quantity.toFixed(2)}</td>
                            <td class="text-right">${unitPrice.toFixed(2)}</td>
                            <td class="text-right">${amount.toFixed(2)}</td>
                        </tr>`;
          })
          .join("\n                    ")
      : `<tr>
                        <td class="text-center">1</td>
                        <td>No items available</td>
                        <td class="text-center">0.00</td>
                        <td class="text-right">0.00</td>
                        <td class="text-right">0.00</td>
                    </tr>`;

  // Generate note items (empty for now, can be customized)
  const noteItemsHtml = "";

  // Calculate total quantity
  const totalQuantity =
    order.products?.reduce((sum, product) => {
      const quantity = Number(product.quantity) || 0;
      return sum + quantity;
    }, 0) || 0;

  return {
    companyName: DEFAULT_COMPANY_INFO.name,
    companyDetails: DEFAULT_COMPANY_INFO.details,
    invoiceNumber: order.id.toString().padStart(6, "0"),
    invoiceDate,
    customerName: order.customerName || "N/A",
    customerAddress: customerAddressLines.join("\n"),
    formattedDate,
    companyDetailsHtml,
    customerAddressHtml,

    invoiceItemsHtml,
    noteItemsHtml,
    totalQuantity: totalQuantity.toFixed(2),
    subTotal: productSubTotal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    deliveryCharge: deliveryCharge.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    grandTotal: grandTotal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    shippingLabelDetails: order.shippingLabelDetails
      ? order.shippingLabelDetails.replace(/\n/g, '<br>')
      : "N/A",
  };
}

export async function generateInvoiceHTML(order: TOrder): Promise<string> {
  try {
    // Load the invoice template
    const response = await fetch("/templates/invoice.html");
    if (!response.ok) {
      throw new Error("Failed to load invoice template");
    }
    let template = await response.text();

    // Generate data
    const data = generateInvoiceData(order);

    // Replace all placeholders
    Object.entries(data).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      template = template.replace(
        new RegExp(placeholder, "g"),
        value.toString()
      );
    });

    return template;
  } catch (error) {
    console.error("Error generating invoice HTML:", error);
    throw error;
  }
}

export function downloadInvoiceAsPDF(order: TOrder) {
  generateInvoiceHTML(order)
    .then((html) => {
      const filename = `invoice-${order.orderNumber || order.id || "unknown"}`;

      // Create a hidden iframe to avoid showing the invoice
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      const iframeDoc =
        iframe.contentDocument || iframe.contentWindow?.document;
      if (iframeDoc) {
        // Add title to suggest filename
        const modifiedHtml = html.replace(
          "<title>Invoice</title>",
          `<title>${filename}</title>`
        );

        iframeDoc.write(modifiedHtml);
        iframeDoc.close();

        // Wait for content to load, then print
        iframe.onload = () => {
          setTimeout(() => {
            if (iframe.contentWindow) {
              const printWindow = iframe.contentWindow;

              // Add styles to force print colors and hide browser print metadata
              const style = printWindow.document.createElement("style");
              style.textContent = `
                @media print {
                  * {
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                    color-adjust: exact !important;
                  }
                  
                  /* Hide browser print headers and footers */
                  @page {
                    margin: 0;
                    size: A4;
                  }
                  
                  body {
                    margin: 0;
                    padding: 20px;
                  }
                  
                  /* Ensure no page breaks in unwanted places */
                  * {
                    box-sizing: border-box;
                  }
                }
              `;
              printWindow.document.head.appendChild(style);

              // Set document title for filename suggestion
              printWindow.document.title = filename;
              printWindow.print();
            }
            // Remove iframe after printing
            setTimeout(() => {
              document.body.removeChild(iframe);
            }, 1000);
          }, 500);
        };
      } else {
        document.body.removeChild(iframe);
        throw new Error("Unable to create print iframe.");
      }
    })
    .catch((error) => {
      console.error("Error downloading invoice:", error);
      throw error;
    });
}

export async function downloadInvoiceAsPNG(order: TOrder) {
  let tempContainer: HTMLDivElement | null = null;

  try {
    let html = await generateInvoiceHTML(order);
    const filename = `invoice-${
      order.orderNumber || order.id || "unknown"
    }.png`;

    // Modify HTML to fix column widths for PNG rendering
    html = html.replace(
      /\.items-table th:nth-child\(1\),\s*\.items-table td:nth-child\(1\) \{\s*width: 8%/g,
      '.items-table th:nth-child(1), .items-table td:nth-child(1) { width: 10%; white-space: nowrap'
    );

    html = html.replace(
      /\.items-table th:nth-child\(2\),\s*\.items-table td:nth-child\(2\) \{\s*width: 50%/g,
      '.items-table th:nth-child(2), .items-table td:nth-child(2) { width: 46%'
    );

    // Create a completely isolated container that won't affect the main page
    tempContainer = document.createElement("div");
    tempContainer.style.cssText = `
      position: fixed !important;
      left: -10000px !important;
      top: -10000px !important;
      width: 794px !important;
      height: auto !important;
      overflow: hidden !important;
      pointer-events: none !important;
      visibility: hidden !important;
      z-index: -9999 !important;
      opacity: 0 !important;
      transform: translateZ(0) !important;
      isolation: isolate !important;
    `;

    const tempDiv = document.createElement("div");
    tempDiv.style.cssText = `
      width: 794px !important;
      background: white !important;
      margin: 0 !important;
      padding: 20px !important;
      box-sizing: border-box !important;
      font-family: Arial, sans-serif !important;
      font-size: 14px !important;
      line-height: 1.4 !important;
      color: black !important;
      transform: translateZ(0) !important;
    `;
    tempDiv.innerHTML = html;

    tempContainer.appendChild(tempDiv);
    document.body.appendChild(tempContainer);

    // Wait for layout to settle
    await new Promise(resolve => setTimeout(resolve, 100));

    // Use html-to-image to convert to PNG
    const { toPng } = await import("html-to-image");

    // Make visible only for the capture, but keep it isolated
    tempContainer.style.visibility = "visible";
    tempContainer.style.opacity = "1";

    const dataUrl = await toPng(tempDiv, {
      backgroundColor: "#ffffff",
      pixelRatio: 2, // Higher resolution
      width: 794,
      cacheBust: true,
      skipFonts: true, // Skip web font processing to avoid CORS issues
      useCORS: false, // Disable CORS to prevent cross-origin errors
      allowTaint: false, // Don't allow tainted canvas
      foreignObjectRendering: false, // Use SVG rendering instead
    });

    // Download the image
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Error downloading invoice as PNG:", error);
    throw error;
  } finally {
    // Always cleanup, even if there was an error
    if (tempContainer && document.body.contains(tempContainer)) {
      document.body.removeChild(tempContainer);
    }
  }
}

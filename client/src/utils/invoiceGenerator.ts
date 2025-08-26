import type { TOrder } from "@/types/order";
import html2pdf from 'html2pdf.js';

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
      ? order.orderTotal - (order.deliveryCharge || 0)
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
    .map((line) => `<p>${line}</p>`)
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
    invoiceNumber: order.orderNumber,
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
      ? order.shippingLabelDetails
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
      console.log('Generated HTML length:', html.length);
      console.log('First 500 chars:', html.substring(0, 500));
      
      // Use html2pdf library for automatic PDF download
      const filename = `invoice-${order.orderNumber || order.id || 'unknown'}.pdf`;
      
      // Try a direct approach - create element from the invoice content only
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const invoiceElement = doc.querySelector('#invoice') || doc.querySelector('.invoice') || doc.body;
      
      if (!invoiceElement) {
        throw new Error('Could not find invoice element in HTML');
      }

      // Create container and copy the invoice content
      const container = document.createElement('div');
      container.innerHTML = invoiceElement.outerHTML;
      
      // Apply styles directly to container
      container.style.cssText = `
        position: absolute;
        top: 0px;
        left: 0px;
        width: 800px;
        background: white;
        font-family: Arial, sans-serif;
        color: black;
        padding: 20px;
        box-sizing: border-box;
      `;
      
      document.body.appendChild(container);
      
      console.log('Container content:', container.innerHTML.substring(0, 200));
      console.log('Container dimensions:', container.offsetWidth, container.offsetHeight);

      // Wait for content to render
      setTimeout(() => {
        // Simple html2pdf options
        const opt = {
          margin: 0.5,
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { 
            scale: 2,
            logging: true,
            useCORS: false,
            allowTaint: false
          },
          jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
        };

        console.log('Starting PDF generation...');
        
        html2pdf().set(opt).from(container).toPdf().get('pdf').then((pdf: any) => {
          console.log('PDF generated successfully');
          pdf.save(filename);
          document.body.removeChild(container);
        }).catch((error: any) => {
          console.error('Error generating PDF:', error);
          document.body.removeChild(container);
          
          // Fallback: try with the print method
          console.log('Trying fallback method...');
          fallbackToPrint(html, filename);
        });
      }, 2000);
    })
    .catch((error) => {
      console.error("Error downloading invoice:", error);
      throw error;
    });
}

// Fallback function using print
function fallbackToPrint(html: string, filename: string) {
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (iframeDoc) {
    const modifiedHtml = html.replace('<title>Invoice</title>', `<title>${filename}</title>`);
    iframeDoc.write(modifiedHtml);
    iframeDoc.close();

    iframe.onload = () => {
      setTimeout(() => {
        if (iframe.contentWindow) {
          iframe.contentWindow.document.title = filename;
          iframe.contentWindow.print();
        }
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1000);
      }, 500);
    };
  }
}

const cron = require('node-cron');
const Product = require('../model/productModel');
const sendEmail = require('./sendEmail');

const startCronJobs = () => {
  // Scans exactly at 08:00 AM every single day.
  cron.schedule('0 8 * * *', async () => {
    try {
      console.log('CRON INITIATED: Scanning BME Inventory constraints...');
      
      const lowStockItems = await Product.find({ quantity: { $lt: 5 } });
      const outOfStockItems = await Product.find({ quantity: 0 });

      if (lowStockItems.length > 0 || outOfStockItems.length > 0) {
        
        // Map payloads dynamically outlining critical administration metrics.
        let emailMessage = `
          <h2>Urgent BME Inventory Warning</h2>
          <p>Please review the automated system ping marking depleted critical infrastructure equipment:</p>
          
          <h3>Out Of Stock:</h3>
          <ul>
            ${outOfStockItems.map(i => `<li><b>${i.name}</b> (SKU: ${i.sku}) - 0 Remaining</li>`).join('')}
          </ul>

          <h3>Low Stock Alert:</h3>
          <ul>
            ${lowStockItems.filter(i => i.quantity > 0).map(i => `<li><b>${i.name}</b> (SKU: ${i.sku}) - Only ${i.quantity} Remaining</li>`).join('')}
          </ul>
          
          <p>This is an automated metric ping deployed by the BME Storage Network.</p>
        `;

        // Dispatch routing to default Administration Email.
        // During testing we can assume deployment defaults.
        const adminEmail = process.env.EMAIL_USER;

        if (adminEmail) {
          await sendEmail(
            "BME System Alert: Critical Inventory Depletions",
            emailMessage,
            adminEmail,
            process.env.EMAIL_USER,
            process.env.EMAIL_PASS
          );
          console.log(`CRON SUCCESS: Alert successfully transmitted to: ${adminEmail}`);
        } else {
          console.error("CRON WARNING: EMAIL_USER environment variable absent. Alert aborted.");
        }
      } else {
        console.log("CRON TERMINATED: Stock margins securely normalized.");
      }

    } catch (error) {
      console.error("CRON FAIL: Error executing automated scheduling scan.", error);
    }
  });
};

module.exports = startCronJobs;

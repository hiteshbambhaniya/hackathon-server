require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Extension = require('../src/models/Extension');
const Counter = require('../src/models/Counter');

const users = [
  { name: 'Admin', email: 'admin@company.com', passwordHash: 'Admin123!', role: 'admin', department: 'Support Ops' },
  { name: 'Kishor', email: 'kishor@company.com', passwordHash: 'Support123!', role: 'support', department: 'Payments' },
  { name: 'Jay P', email: 'jayp@company.com', passwordHash: 'Support123!', role: 'support', department: 'Core Magento Dev' },
  { name: 'Dipali', email: 'dipali@company.com', passwordHash: 'Support123!', role: 'support', department: 'Frontend UI' }
];

const extensions = [
  { name: 'razorpay', displayName: 'Razorpay Payment Gateway', vendor: 'Razorpay', category: 'Payment', department: 'Payments', priority: 10, knowledgeBase: 'Razorpay Magento 2 payment gateway extension. Common issues: 502 errors during payment callback, webhook signature mismatch, order status stuck on pending_payment. Error codes: RZP-502 (gateway timeout), RZP-AUTH (authentication failed), RZP-WH (webhook failure).' },
  { name: 'stripe', displayName: 'Stripe Payments', vendor: 'Stripe', category: 'Payment', department: 'Payments', priority: 10, knowledgeBase: 'Stripe Magento 2 payment integration. Common issues: payment intent creation failures, 3D Secure redirect loops, webhook endpoint not receiving events. Error codes: STRIPE-PI (payment intent error), STRIPE-3DS (3D Secure failure), STRIPE-WH (webhook misconfiguration).' },
  { name: 'paypal', displayName: 'PayPal Express Checkout', vendor: 'PayPal', category: 'Payment', department: 'Payments', priority: 9, knowledgeBase: 'PayPal Express Checkout for Magento 2. Common issues: IPN not received, express checkout button not rendering, currency mismatch errors. Error codes: PP-IPN (IPN failure), PP-BTN (button render error), PP-CUR (currency mismatch).' },
  { name: 'ccavenue', displayName: 'CCAvenue Payment Gateway', vendor: 'CCAvenue', category: 'Payment', department: 'Payments', priority: 8, knowledgeBase: 'CCAvenue Magento 2 integration. Common issues: checksum validation failure, redirect URL mismatch, transaction status not updating. Error codes: CCA-CHK (checksum error), CCA-URL (redirect mismatch), CCA-TXN (transaction update failure).' },
  { name: 'payu', displayName: 'PayU Money', vendor: 'PayU', category: 'Payment', department: 'Payments', priority: 8, knowledgeBase: 'PayU Money Magento 2 payment gateway. Common issues: hash validation errors, split payment failures, refund processing delays. Error codes: PAYU-HASH (hash mismatch), PAYU-SPLIT (split payment error), PAYU-REF (refund processing failure).' },
  { name: 'onestepcheckout', displayName: 'OneStepCheckout', vendor: 'Amasty', category: 'Checkout', department: 'Frontend UI', priority: 9, knowledgeBase: 'OneStepCheckout Magento 2 module. Common issues: shipping methods not loading, JS errors on checkout page, address validation conflicts with other extensions. Error codes: OSC-JS (JavaScript error), OSC-SHIP (shipping method load failure), OSC-ADDR (address validation conflict).' },
  { name: 'iwd-checkout', displayName: 'IWD Checkout Suite', vendor: 'IWD', category: 'Checkout', department: 'Frontend UI', priority: 7, knowledgeBase: 'IWD Checkout Suite for Magento 2. Common issues: step navigation broken, payment step not loading, mobile layout issues. Error codes: IWD-NAV (navigation error), IWD-PAY (payment step failure), IWD-MOB (mobile layout broken).' },
  { name: 'amasty-osc', displayName: 'Amasty One Step Checkout', vendor: 'Amasty', category: 'Checkout', department: 'Frontend UI', priority: 7, knowledgeBase: 'Amasty One Step Checkout for Magento 2. Common issues: GeoIP not resolving, coupon field conflicts, custom field validation errors. Error codes: AM-GEO (GeoIP failure), AM-CPN (coupon conflict), AM-FLD (custom field validation).' },
  { name: 'elasticsearch', displayName: 'Elasticsearch Suite', vendor: 'Amasty', category: 'Search', department: 'Core Magento Dev', priority: 8, knowledgeBase: 'Elasticsearch integration for Magento 2. Common issues: index out of sync, search results missing products, memory limit exceeded during reindex. Error codes: ES-IDX (index sync failure), ES-MEM (memory limit exceeded), ES-MAP (mapping error).' },
  { name: 'layered-navigation', displayName: 'Layered Navigation', vendor: 'Amasty', category: 'Navigation', department: 'Frontend UI', priority: 7, knowledgeBase: 'Layered Navigation Pro for Magento 2. Common issues: filter counts incorrect, AJAX loading broken, SEO-friendly URLs generating 404s. Error codes: LN-CNT (filter count mismatch), LN-AJAX (AJAX failure), LN-SEO (SEO URL 404).' },
  { name: 'product-feed', displayName: 'Product Feed Export', vendor: 'Amasty', category: 'Marketing', department: 'Core Magento Dev', priority: 6, knowledgeBase: 'Product Feed Export for Google Shopping, Facebook etc. Common issues: feed generation timeout, missing attributes in feed, cron job not triggering. Error codes: PF-TIME (generation timeout), PF-ATTR (missing attributes), PF-CRON (cron failure).' },
  { name: 'smtp', displayName: 'SMTP Email Extension', vendor: 'Mageplaza', category: 'Email', department: 'Support Ops', priority: 6, knowledgeBase: 'SMTP Email extension for Magento 2. Common issues: authentication failures with Gmail, emails going to spam, TLS certificate errors. Error codes: SMTP-AUTH (authentication failure), SMTP-TLS (TLS error), SMTP-SPM (spam classification).' },
  { name: 'reward-points', displayName: 'Reward Points', vendor: 'Amasty', category: 'Marketing', department: 'Core Magento Dev', priority: 5, knowledgeBase: 'Reward Points program for Magento 2. Common issues: points not accruing on order, expiry calculation wrong, points not showing in checkout. Error codes: RP-ACC (accrual failure), RP-EXP (expiry calculation error), RP-CHK (checkout display issue).' },
  { name: 'page-builder', displayName: 'Page Builder Extended', vendor: 'Magezon', category: 'Content', department: 'Frontend UI', priority: 6, knowledgeBase: 'Page Builder extension for Magento 2. Common issues: widget rendering broken after upgrade, drag-drop not working in admin, content blocks disappearing on storefront. Error codes: PB-WDG (widget render error), PB-DND (drag-drop failure), PB-BLK (content block missing).' },
  { name: 'order-management', displayName: 'Order Management Suite', vendor: 'Fooman', category: 'Orders', department: 'Core Magento Dev', priority: 7, knowledgeBase: 'Order Management Suite for Magento 2. Common issues: PDF invoice generation failure, order grid custom columns missing, bulk action timeouts. Error codes: OM-PDF (PDF generation error), OM-GRID (grid column missing), OM-BULK (bulk action timeout).' },
  { name: 'customer-segmentation', displayName: 'Customer Segmentation', vendor: 'Amasty', category: 'Marketing', department: 'Core Magento Dev', priority: 5, knowledgeBase: 'Customer Segmentation for Magento 2. Common issues: segment rules not applying, customer group sync failing, performance issues with large customer base. Error codes: CS-RULE (rule application failure), CS-SYNC (group sync error), CS-PERF (performance degradation).' },
  { name: 'shipping-rules', displayName: 'Shipping Rules Pro', vendor: 'Amasty', category: 'Shipping', department: 'Core Magento Dev', priority: 7, knowledgeBase: 'Shipping Rules Pro for Magento 2. Common issues: rate calculation wrong, rules conflicting, free shipping threshold not working. Error codes: SR-CALC (rate calculation error), SR-CONF (rule conflict), SR-FREE (free shipping threshold failure).' },
  { name: 'blog', displayName: 'Blog Extension', vendor: 'Magefan', category: 'Content', department: 'Frontend UI', priority: 4, knowledgeBase: 'Blog extension for Magento 2. Common issues: URL rewrites conflicting with CMS pages, sitemap not including posts, comment moderation not working. Error codes: BLG-URL (URL rewrite conflict), BLG-MAP (sitemap error), BLG-CMT (comment moderation failure).' },
  { name: 'import-export', displayName: 'Improved Import/Export', vendor: 'Firebear', category: 'Data', department: 'Core Magento Dev', priority: 8, knowledgeBase: 'Improved Import/Export for Magento 2. Common issues: CSV parsing errors with special characters, memory exhaustion on large imports, image import path resolution. Error codes: IE-CSV (CSV parse error), IE-MEM (memory exhaustion), IE-IMG (image path resolution failure).' },
  { name: 'social-login', displayName: 'Social Login', vendor: 'Mageplaza', category: 'Authentication', department: 'Frontend UI', priority: 5, knowledgeBase: 'Social Login for Magento 2 (Google, Facebook, Apple). Common issues: OAuth callback URL mismatch, token refresh failures, account linking conflicts. Error codes: SL-OAUTH (OAuth callback error), SL-TKN (token refresh failure), SL-LINK (account linking conflict).' }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Extension.deleteMany({});
    await Counter.deleteMany({});

    // Seed users
    await User.create(users);
    console.log(`Seeded ${users.length} users`);

    // Seed extensions
    await Extension.insertMany(extensions);
    console.log(`Seeded ${extensions.length} extensions`);

    // Initialize TCK counter
    await Counter.create({ _id: 'ticket_token', seq: 1000 });
    console.log('Initialized TCK counter at 1000');

    console.log('\nSeed complete! Default login:');
    console.log('  Email: admin@company.com');
    console.log('  Password: Admin123!');

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();

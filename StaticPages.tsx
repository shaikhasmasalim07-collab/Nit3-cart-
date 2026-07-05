import { ArrowLeft } from 'lucide-react';
import { ViewState } from '../types';

export function StaticPage({ view, onViewChange }: { view: ViewState, onViewChange: (v: ViewState) => void }) {
  const pages: Record<string, { title: string, content: React.ReactNode }> = {
    'privacy': {
      title: 'Privacy Policy',
      content: (
        <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
          <p>At Nit3Cart, we take your privacy seriously. This policy describes what personal information we collect and how we use it.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Information Collection</h3>
          <p>We collect information such as your name, delivery address, and phone number solely for the purpose of fulfilling your grocery and craft orders in Aurangabad.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Data Security</h3>
          <p>We implement security measures to protect your personal information. Payment details for UPI or other transactions are securely handled by our payment partners.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Contact Us</h3>
          <p>If you have any questions about this Privacy Policy, please contact us at saleemshaikh3010@gmail.com.</p>
        </div>
      )
    },
    'return-policy': {
      title: 'Return & Refund Policy',
      content: (
        <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
          <p>We want you to be completely satisfied with your purchase from Nit3Cart.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Groceries</h3>
          <p>For perishable grocery items, please report any issues within 24 hours of delivery. We will arrange a replacement or refund.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Craft Items</h3>
          <p>Handmade craft items can be returned within 7 days of delivery if they are damaged or defective. Please ensure the item is in its original packaging.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Process</h3>
          <p>Contact our support team with your order number. Once approved, refunds are processed within 5-7 business days.</p>
        </div>
      )
    },
    'how-to-order': {
      title: 'How to Order',
      content: (
        <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
          <ol className="list-decimal pl-4 space-y-3">
            <li><strong>Select your item.</strong></li>
            <li><strong>Fill the order details.</strong></li>
            <li><strong>Add to Cart.</strong></li>
            <li><strong>Click PhonePe and pay the amount.</strong></li>
            <li><strong>Take a screenshot.</strong></li>
            <li><strong>Confirm on WhatsApp and upload the screenshot.</strong></li>
            <li><strong>Admin accepts the order.</strong></li>
            <li><strong>Order is ready now.</strong></li>
            <li><strong>Delivered within 30 to 90 minutes.</strong></li>
          </ol>
        </div>
      )
    },
    'terms': {
      title: 'Terms of Service',
      content: (
        <div className="space-y-4 text-xs text-gray-700 leading-relaxed">
          <p>Welcome to Nit3Cart. By using our services, you agree to these terms.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Service Area</h3>
          <p>Our delivery services are strictly limited to Aurangabad, Maharashtra. Orders outside this area will be canceled.</p>
          <h3 className="font-bold text-gray-900 text-sm mt-4">Product Availability</h3>
          <p>All orders are subject to product availability. We reserve the right to limit the quantities of any products or services that we offer.</p>
        </div>
      )
    }
  };

  const page = pages[view as string];

  if (!page) return null;

  return (
    <div className="p-4 max-w-2xl mx-auto min-h-[60vh]">
      <div className="flex items-center mb-6">
        <ArrowLeft size={18} className="mr-3 cursor-pointer text-gray-600" onClick={() => onViewChange('shop')} />
        <h2 className="text-sm font-semibold">{page.title}</h2>
      </div>
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
        {page.content}
      </div>
    </div>
  );
}

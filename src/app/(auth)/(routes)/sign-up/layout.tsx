import React from 'react';
import { Metadata } from 'next';
import { registerMetadata } from '@/lib/constant';
// import { SignUpNav } from './_component/SignUpNav';
// import CouponPromotionalBanner from './_component/coupon-promotional-banner';
// import FloatingWhatsappButton from './_component/floating-whatsapp-btn';
// import TrustedLogistics from './_component/TrustedLogistics';
// import Testimonials from './_component/Testimonials';
// import Footer from './_component/footer';
// import DeliveryPartnerSection from './_component/DeliverPartnerSection';
// import Integrations from './_component/Integrations';
// import WhySharkship from './_component/WhySharkship';

export const metadata: Metadata = {
  title: registerMetadata.title,
  description: registerMetadata.description
};

const SignUpLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex min-h-dvh flex-col">
      {/* <CouponPromotionalBanner /> */}
      {/* <SignUpNav /> */}
      <div className="relative">{children}</div>
      <div>
        {/* <WhySharkship />
        <TrustedLogistics />
        <Integrations /> */}
        {/* <Testimonials /> */}
      </div>
      {/* <FloatingWhatsappButton /> */}
      {/* <Footer /> */}
    </div>
  );
};

export default SignUpLayout;

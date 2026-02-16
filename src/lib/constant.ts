export const couriers = [
    'Dtdc',
    'XpressBees',
    'Delhivery',
    'Ecom',
    'Ekart',
    'Shadowfax',
    'Amazon_ATS',
    'BlueDart',
    'Shree_Maruti'
  ];
  
  export const statusList = [
    'TO_BE_PROCESSED',
    'PROCESSED',
    'CANCELLED',
    'DISPUTED',
    'SHIPPED',
    'DELIVERED',
    'OUT_FOR_DELIVERY',
    'NOT_DELIVERED',
    'RETURNED',
    'NDR',
    'RE_ATTEMPTED',
    'LOST',
    'DELETED'
  ];
  
  export const typeOfBusiness = [
    'Clothing',
    'Mobile phone & accesories',
    'Beauty & Personal care',
    'Home Decor',
    'Home & Kitchen Appliances',
    'Footwear',
    'Jewellery & Watches',
    'Documents',
    'Food and Beverage',
    'Miscellaneous'
  ] as const;
  
  export const businessEntity = [
    {
      value: 'SOLE_PROPRIETORSHIP',
      label: 'Sole Proprietorship'
    },
    {
      value: 'PRIVATE_LIMITED_COMPANY',
      label: 'Private Limited Company'
    },
    {
      value: 'LIMITED_LIABILITY_PARTNERSHIP',
      label: 'Limited Liability Partnership (LLP)'
    }
  ] as const;
  
  export const loginMetadata = {
    title: 'Sharkship | Login',
    description:
      'Login to Sharkship to start delivering your parcel to almost all pincodes in the country'
  };
  
  export const registerMetadata = {
    title: 'Sharkship | Sign Up',
    description:
      'Sharkship is a platform that helps you automate, accelerate, and aggregate your logistics operations.'
  };
  
  export const dashboardMetadata = {
    title: 'Sharkship | Dashboard',
    description:
      'Sharkship is a platform that helps you automate, accelerate, and aggregate your logistics operations.'
  };
  
  export const BASE_URL = process.env.API_URI;

  export const MAP_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
  
  export const WORLD_DURATION = 20;
  
  export const WORLD_START = -250;
  export const WORLD_END = 400;
  
  export const yellowColor = 'hsl(52, 100%, 50%)';
  // light dark color for the road
  export const roadColor = 'black';
  
  export const FLOOR_HEIGHT = 6;
  
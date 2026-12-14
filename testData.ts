import dotenv from "dotenv";
dotenv.config();

export interface Credentials {
  userName: string;
  password: string;
  firstLastName?: string; // optional field
}

export interface CreditCardDetails {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardHolderName: string;
  paymentType: string;
}

export interface PayPalDetails {
  email: string;
  password: string;
}

export interface MagentoAPI {
  bearerToken: string;
  baseURL: string;
}

export interface ORRAPI {
  baseURL: string;
}

export interface AddressDetails {
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface SearchKeywords {
  searchTerm: string;
}

export const Visa: CreditCardDetails = {
    cardNumber: "4111 1111 1111 1111",
    expiryDate: "03/30",
    cvv: "737",
    cardHolderName: "D2R Automation",
    paymentType: "Visa",
};

export const Mastercard: CreditCardDetails = {
    cardNumber: "5555 3412 4444 1115",
    expiryDate: "03/30",
    cvv: "737",
    cardHolderName: "D2R Automation Mastercard",
    paymentType: "Mastercard",
};

export const Amex: CreditCardDetails = {
    cardNumber: "3700 000001 00018",
    expiryDate: "03/30",
    cvv: "7373",
    cardHolderName: "D2R Automation AmexCard",
    paymentType: "Amex",
};

export const Discover: CreditCardDetails = {
    cardNumber: "6011 6011 6011 6611",
    expiryDate: "03/30",
    cvv: "737",
    cardHolderName: "D2R Automation DiscoverCard",
    paymentType: "Discover",
};

export const UnionPay: CreditCardDetails = {
    cardNumber: "8171 9999 2766 0000",
    expiryDate: "10/30",
    cvv: "737",
    cardHolderName: "D2R Automation UnionPayCard",
    paymentType: "UnionPay",
};

export const testData: {
  prodAccounts: { [key: string]: Credentials };
  uatAccounts: { [key: string]: Credentials };

  magentoAPI: { [env: string]: MagentoAPI };
  ORRAPI: ORRAPI;
  creditCardDetails: CreditCardDetails[];
  payPalDetails: PayPalDetails;
  addressDetails: { [region: string]: AddressDetails };
} = {
  prodAccounts: {
    USD: {
      userName: "svc-sciels-qe-d2r-test+produsd@elsevier.com",
      password: "Spoon!23",
    },
    GBP: {
      userName: "test.elsevier.b2b.ecom+prodgbp@gmail.com",
      password: "Spoon!23",
    },
    EUR: {
      userName: "svc-sciels-qe-d2r-test+prodeur@elsevier.com",
      password: "Spoon!23",
    },
     JPY: {
      userName: "svc-sciels-qe-d2r-test+prodjpy@elsevier.com",
      password: "Spoon!23",
    },
     CNY: {
      userName: "svc-sciels-qe-d2r-test+prodcny@elsevier.com",
      password: "Spoon!23",
    },
    INR: {
      userName: "svc-sciels-qe-d2r-test+prodinr@elsevier.com",
      password: "Spoon!23",
    },
  },
  uatAccounts: {
    USD: {
      userName: "svc-sciels-qe-d2r-test+uatusd@elsevier.com",
      password: "Spoon!23",
    },
    GBP: {
      userName: "svc-sciels-qe-d2r-test+uatgbp@elsevier.com",
      password: "Spoon!23",
    },
    EUR: {
      userName: "svc-sciels-qe-d2r-test+uateur@elsevier.com",
      password: "Spoon!23",
    },
     JPY: {
      userName: "svc-sciels-qe-d2r-test+uatjpy@elsevier.com",
      password: "Spoon!23",
    },
    CNY: {
      userName: "svc-sciels-qe-d2r-test+uatcny@elsevier.com",
      password: "Spoon!23",
    },
    INR: {
      userName: "svc-sciels-qe-d2r-test+uatinr@elsevier.com",
      password: "Spoon!23",
    },
    BILLING: {
      userName: "svc-sciels-qe-d2r-test+uatbilling@elsevier.com",
      password: "Spoon!23",
    }
  },

  magentoAPI: {
    UAT: {
      bearerToken: process.env.B2B_UAT_Magento_bearer_Token || "dls57nblrg1y35t3tw9867eken7dv2ap",
      baseURL: "https://researcher.uat.b2bcommerce.elsevier.com",
    },
  },

  ORRAPI: {
    baseURL:
      "https://internal-order-api.business-services-bts-np.cortex.elsevier.systems",
  },

  creditCardDetails: [Visa, Mastercard, Amex, Discover, UnionPay],
    
   payPalDetails: {
    email: "SB-TestPaypalAPAC@personal.example.com",
    password: "Spoon!23",
  },

  addressDetails: {
    "US": {
      streetAddress: "23 Wall street",
      city: "New York",
      state: "43",
      zipCode: "10001",
      country: "US",
    },
     "CN": {
      streetAddress: "Shang Di San Jie",
      city: "Maan Township",
      state: "Beijing",
      zipCode: "344205",
      country: "CN",
    },
     "UK": {
      streetAddress: "Oxford Street",
      city: "London",
      state: "London",
      zipCode: "W1D 1BS",
      country: "GB",
    },
    "DE": {
      streetAddress: "89 rue des Soeurs",
      city: "La Celle-saint-cloud",
      state: "Île-de-France",
      zipCode: "78170",
      country: "FR",
    },
    "IN": {
      streetAddress: "Velachery",
      city: "Chennai",
      state: "TN",
      zipCode: "600024",
      country: "IN",
    },
      "JP": {
      streetAddress: "17 Nishigoken",
      city: "Tokyo",
      state: "Shinjuku",
      zipCode: "620812",
      country: "JP",
    },
  },
};

export const magentoAPIB2BAndD2R= {
  DEV: "https://business.dev.b2bcommerce.elsevier.com/",
  UAT: "https://business.uat.b2bcommerce.elsevier.com/",
  STAGING: "",
  // OAuth 1.0 (HMAC-SHA256) credentials from Magento Admin > System > Integrations
  oauth: {
    DEV: {
      consumerKey: process.env.CONSUMER_KEY_IOP_D2R_DEV ?? "",
      consumerSecret: process.env.CONSUMER_SECRET_IOP_D2R_DEV ?? "",
      accessToken: process.env.ACCESS_TOKEN_IOP_D2R_DEV ?? "",
      tokenSecret: process.env.TOKEN_SECRET_IOP_D2R_DEV ?? "",
    },
    UAT: {
      consumerKey: process.env.CONSUMER_KEY_IOP_D2R_UAT ?? "",
      consumerSecret: process.env.CONSUMER_SECRET_IOP_D2R_UAT ?? "",
      accessToken: process.env.ACCESS_TOKEN_IOP_D2R_UAT ?? "",
      tokenSecret: process.env.TOKEN_SECRET_IOP_D2R_UAT ?? "",
    },
    STAGING: {
      consumerKey: process.env.CONSUMER_KEY_IOP_D2R_STAGING ?? "",
      consumerSecret: process.env.CONSUMER_SECRET_IOP_D2R_STAGING ?? "",
      accessToken: process.env.ACCESS_TOKEN_IOP_D2R_STAGING ?? "",
      tokenSecret: process.env.TOKEN_SECRET_IOP_D2R_STAGING ?? "",
    },
  },
};

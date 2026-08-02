export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type Pdf = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  coverImageUrl: string | null;
  categoryId: string;
  pageCount: number;
  createdAt: string;
  updatedAt?: string;
  author?: string | null;
  verified?: boolean;
  slug?: string;
  status?: string;
  tags?: string[];
  featured?: boolean;
};

export type DisplayDocument = Pdf & {
  eyebrow: string;
  author: string;
  verified: boolean;
  progress?: number;
};

export type UserProfile = {
  id: string;
  email: string;
  name: string;
  username?: string;
  role: string;
};

export type RazorpaySuccessResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

export type RazorpayFailureResponse = {
  error: {
    description?: string;
  };
};

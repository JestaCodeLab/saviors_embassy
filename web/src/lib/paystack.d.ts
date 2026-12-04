declare module "@paystack/inline-js" {
  type Callbacks = {
    onSuccess?: (transaction: { reference: string }) => void;
    onCancel?: () => void;
    onLoad?: () => void;
    onError?: (error: { message: string }) => void;
  };
  export default class PaystackPop {
    resumeTransaction(accessCode: string, callbacks?: Callbacks): unknown;
  }
}

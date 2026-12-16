import toaster from "./toaster-instance";

type ToastType = "success" | "error";
const show = (msg: string, type: ToastType) => {
    toaster.create({ description: msg, type });
};

const appToaster = {
    success: (msg: string) => show(msg, "success"),
    error: (msg: string) => show(msg, "error"),
};

export default appToaster;

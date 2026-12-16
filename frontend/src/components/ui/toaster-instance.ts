import { createToaster } from "@chakra-ui/react"

const toaster = createToaster({
  placement: "bottom-end",
  pauseOnPageIdle: true,
  max: 5,
})

export default toaster;


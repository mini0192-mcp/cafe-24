export function validateProductNo(productNo: number): void {
  if (!Number.isInteger(productNo) || productNo < 1) {
    throw new Error("Invalid product number: productNo must be a positive integer");
  }
}

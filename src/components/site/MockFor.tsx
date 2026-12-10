import { BookingMock, InventoryMock, OrdersMock, OverviewMock, SaasMock, StaffMock } from "./Mockups";

export function MockFor({ kind }: { kind: string }) {
  switch (kind) {
    case "inventory":
      return <InventoryMock />;
    case "orders":
      return <OrdersMock />;
    case "staff":
      return <StaffMock />;
    case "booking":
      return <BookingMock />;
    case "saas":
      return <SaasMock />;
    default:
      return <OverviewMock />;
  }
}

import { ParkedCar } from "@/components/cars/PixelCar";
import type { CarId } from "@/content/cars";

export default function PageHeader({
  title,
  car,
  children,
}: {
  title: string;
  /** Parks this car on the hairline that the next element draws along its top. */
  car?: CarId;
  children?: React.ReactNode;
}) {
  return (
    <header className={`relative pt-10 sm:pt-12 ${car ? "pb-14" : "pb-(--space-section)"}`}>
      <h1 className="text-title font-medium">{title}</h1>
      {children}
      {car ? <ParkedCar id={car} /> : null}
    </header>
  );
}

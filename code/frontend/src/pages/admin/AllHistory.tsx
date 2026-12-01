import { PageHeader } from "../../components/ui/ui";
import HistoryTable from "../shared/History";

export default function AllHistory() {
  return (
    <>
      <PageHeader title="All donation history" subtitle="Every completed, declined, cancelled and closed donation on the platform" />
      <HistoryTable embedded />
    </>
  );
}

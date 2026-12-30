import { adminApi } from '../../api/endpoints';
import { NameCatalog } from './NameCatalog';

export function DepartmentsPage() {
  return (
    <NameCatalog
      title="Departments"
      description="The departments employees belong to. A department in use cannot be deleted."
      noun="department"
      load={adminApi.departments}
      create={adminApi.createDepartment}
      rename={adminApi.renameDepartment}
      remove={adminApi.deleteDepartment}
    />
  );
}

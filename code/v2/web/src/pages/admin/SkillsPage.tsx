import { adminApi, catalogApi } from '../../api/endpoints';
import { NameCatalog } from './NameCatalog';

export function AdminSkillsPage() {
  return (
    <NameCatalog
      title="Skills catalog"
      description="The skills employees can add to their profiles. A skill in use cannot be deleted."
      noun="skill"
      load={catalogApi.skills}
      create={adminApi.createSkill}
      rename={adminApi.renameSkill}
      remove={adminApi.deleteSkill}
    />
  );
}

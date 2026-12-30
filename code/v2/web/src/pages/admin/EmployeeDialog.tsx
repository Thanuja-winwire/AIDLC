import { useCallback, useState, type FormEvent } from 'react';
import { errorMessage } from '../../api/client';
import { adminApi } from '../../api/endpoints';
import { ROLE_LABELS, type EmployeeUpdate, type Role, type User } from '../../api/types';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { SelectField, TextField } from '../../ui/Field';
import { Alert, Loading, useLoad } from '../../ui/States';

interface EmployeeDialogProps {
  /** The employee being edited; omit to add one. */
  employee?: User;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@][^\s@.]*\.[^\s@]+$/;

export function EmployeeDialog({ employee, onClose, onSaved }: EmployeeDialogProps) {
  const loadLists = useCallback(async () => {
    const [departments, employees, jobRoles] = await Promise.all([
      adminApi.departments(),
      adminApi.employees(),
      adminApi.jobRoles(),
    ]);
    return { departments, employees, jobRoles };
  }, []);
  const { data, error: loadError, loading } = useLoad(loadLists);

  const [fullName, setFullName] = useState(employee?.full_name ?? '');
  const [email, setEmail] = useState(employee?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(employee?.role ?? 'employee');
  const [jobRoleId, setJobRoleId] = useState(employee?.job_role_id?.toString() ?? '');
  const [departmentId, setDepartmentId] = useState(employee?.department_id?.toString() ?? '');
  const [managerId, setManagerId] = useState(employee?.manager_id?.toString() ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const found: Record<string, string> = {};
    if (!fullName.trim()) found.fullName = 'Enter a full name.';
    if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Enter a valid email address.';
    if (!employee && password.length < 8) found.password = 'Use at least 8 characters.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const department = departmentId ? Number(departmentId) : null;
    const manager = managerId ? Number(managerId) : null;
    const jobRole = jobRoleId ? Number(jobRoleId) : null;
    setBusy(true);
    setError(null);
    try {
      if (!employee) {
        await adminApi.createEmployee({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
          role,
          department_id: department,
          manager_id: manager,
          job_role_id: jobRole,
        });
        onSaved(`${fullName.trim()} added`);
      } else {
        const changes: EmployeeUpdate = {};
        if (fullName.trim() !== employee.full_name) changes.full_name = fullName.trim();
        if (email.trim() !== employee.email) changes.email = email.trim();
        if (role !== employee.role) changes.role = role;
        if (department !== employee.department_id) changes.department_id = department;
        if (manager !== employee.manager_id) changes.manager_id = manager;
        if (jobRole !== employee.job_role_id) changes.job_role_id = jobRole;
        if (Object.keys(changes).length > 0) await adminApi.updateEmployee(employee.id, changes);
        onSaved(`${fullName.trim()} updated`);
      }
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  const managers = (data?.employees ?? []).filter((e) => e.role === 'manager' && e.is_active && e.id !== employee?.id);

  return (
    <Dialog title={employee ? `Edit ${employee.full_name}` : 'Add employee'} onClose={onClose}>
      {loading && <Loading />}
      {loadError && <Alert>{loadError}</Alert>}
      {data && (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <TextField label="Full name" value={fullName} error={errors.fullName} onChange={(e) => setFullName(e.target.value)} />
          <TextField label="Email" type="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
          {!employee && (
            <TextField
              label="Initial password"
              type="password"
              autoComplete="new-password"
              value={password}
              error={errors.password}
              hint="At least 8 characters. Share it with the employee securely."
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
          <SelectField label="Role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </SelectField>
          <SelectField label="Job role" value={jobRoleId} onChange={(e) => setJobRoleId(e.target.value)}>
            <option value="">No job role</option>
            {data.jobRoles.map((j) => (
              <option key={j.id} value={j.id}>
                {j.name}
              </option>
            ))}
          </SelectField>
          <SelectField label="Department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">No department</option>
            {data.departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </SelectField>
          <SelectField label="Manager" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
            <option value="">No manager</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name}
              </option>
            ))}
          </SelectField>
          {error && <Alert>{error}</Alert>}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" busy={busy}>
              {employee ? 'Save changes' : 'Add employee'}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

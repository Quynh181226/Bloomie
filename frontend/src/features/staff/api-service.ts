import type { Api } from '../../lib/api.ts';
import { type ServerPlace, toPlace } from '../auth/api-service.ts';
import type { Role } from '../auth/types.ts';
import type { Employee, EmployeeChange, StaffService } from './types.ts';

type ServerEmployee = {
  id: string;
  userId: string;
  code: string;
  fullName: string;
  phone: string;
  email: string;
  employmentType: 'FULL_TIME' | 'PART_TIME';
  startDate: string;
  endDate: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  branchId: string;
  branchName: string;
  branchKind: ServerPlace['kind'];
  role: 'OWNER' | 'MANAGER' | 'STAFF';
  severalRoles: boolean;
};

const toEmployee = (e: ServerEmployee): Employee => ({
  id: e.id,
  userId: e.userId,
  code: e.code,
  name: e.fullName,
  phone: e.phone,
  email: e.email,
  employment: e.employmentType === 'FULL_TIME' ? 'full' : 'part',
  startDate: e.startDate,
  endDate: e.endDate,
  working: e.status === 'ACTIVE',
  place: toPlace({ id: e.branchId, name: e.branchName, kind: e.branchKind }),
  role: e.role.toLowerCase() as Role,
  severalRoles: e.severalRoles,
});

const toChange = ({ name, phone, email, employment, role, placeId }: EmployeeChange) => ({
  fullName: name,
  phone,
  email,
  employmentType: employment === 'full' ? 'FULL_TIME' : 'PART_TIME',
  role: role.toUpperCase(),
  branchId: placeId,
});

/** Nhân sự với identity-service (T037). Riêng ca làm của người nghỉ việc nằm ở workforce-service. */
export function createStaffService(api: Api): StaffService {
  const path = 'identity/v1/employees';
  return {
    async load() {
      return (await api.call<ServerEmployee[]>('GET', path)).map(toEmployee);
    },
    async add(employee) {
      const added = await api.call<{ employee: ServerEmployee; pin: string; temporaryPassword: string }>('POST', path, {
        body: { startDate: employee.startDate, ...toChange(employee) },
      });
      return { employee: toEmployee(added.employee), pin: added.pin, password: added.temporaryPassword };
    },
    async change(id, change) {
      await api.call('PUT', `${path}/${id}`, { body: toChange(change) });
    },
    async leave({ id, place }, lastDay) {
      await api.call('POST', `${path}/${id}/leave`, { body: { lastDay } });
      return api
        .call('POST', 'workforce/v1/shifts/clear', { body: { branchId: place.id, employeeId: id, lastDay } })
        .then(() => true, () => false);
    },
    async newPin(id) {
      return (await api.call<{ pin: string }>('POST', `${path}/${id}/pin`)).pin;
    },
    async resetPassword(id) {
      return (await api.call<{ temporaryPassword: string }>('POST', `${path}/${id}/password`)).temporaryPassword;
    },
  };
}

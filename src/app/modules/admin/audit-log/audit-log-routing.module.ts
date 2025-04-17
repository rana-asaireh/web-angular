import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuditLogComponent } from './audit-log/audit-log.component';
import { AuditLogListGuard } from './guards/audit-log-list.guard';
import { SecurityAuditLogComponent } from './security-audit-log/security-audit-log.component';
import { SecurityAuditLogListGuard } from './guards/security-audit-log-list.guard';

const routes: Routes = [
	{
		path: '',
		canActivate: [AuditLogListGuard],
		component: AuditLogComponent,
	},
	{
		path: 'security',
		canActivate: [SecurityAuditLogListGuard],
		component: SecurityAuditLogComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuditLogRoutingModule {}

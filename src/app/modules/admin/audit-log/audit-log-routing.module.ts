import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuditLogComponent } from './audit-log/audit-log.component';
import { AuditLogListGuard } from './guards/audit-log-list.guard';

const routes: Routes = [
	{
		path: '',
		canActivate: [AuditLogListGuard],
		component: AuditLogComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AuditLogRoutingModule {}

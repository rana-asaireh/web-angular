import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminAccessRequestsListComponent } from './components/admin-access-requests-list/admin-access-requests-list.component';

const routes: Routes = [
	{
		path: '',
		component: AdminAccessRequestsListComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminAccessRequestsRoutingModule {}

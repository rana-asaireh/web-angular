import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PublicJobsListComponent } from './public-jobs-list/public-jobs-list.component';

const routes: Routes = [{ path: '', component: PublicJobsListComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class PublicPagesRoutingModule {}

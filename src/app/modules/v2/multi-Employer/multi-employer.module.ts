import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { MultiEmployerRoutingListComponent } from './multi-employer-routing-list/multi-employer-routing-list.component';
import { RouterModule } from '@angular/router';
import { MultiEmployerRoutingModule } from './multi-employer-routing.module';
import { MultiEmployerJobsComponent } from './multi-employer-jobs/multi-employer-jobs.component';
import { MultiEmployerCompanyComponent } from './multi-employer-company/multi-employer-company.component';
import { MultiEmployerCompanyItemComponent } from './multi-employer-company/multi-employer-company-item/multi-employer-company-item.component';
import { MultiEmployerJobsItemComponent } from './multi-employer-jobs/multi-employer-jobs-item/multi-employer-jobs-item.component';
import { SearchV2Module } from '@v2/search/search-v2.module';

@NgModule({
	declarations: [
		MultiEmployerRoutingListComponent,
		MultiEmployerJobsComponent,
		MultiEmployerCompanyComponent,
		MultiEmployerCompanyItemComponent,
		MultiEmployerJobsItemComponent,
	],
	imports: [
		CommonModule,
		RouterModule,
		MultiEmployerRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		NgbNavModule,
		SearchV2Module,
	],
})
export class MultiEmployerModule {}

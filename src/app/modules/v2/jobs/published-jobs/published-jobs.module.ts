import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchModule } from '../../search/search.module';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';
import { PublishedJobsComponent } from './components/published-jobs/published-jobs.component';

@NgModule({
	declarations: [PublishedJobsComponent],
	imports: [CommonModule, SearchModule, ManPowerPlanModule, SharedModule, NgbModule],
})
export class PublishedJobsModule {}

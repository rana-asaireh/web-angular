import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchModule } from '../../search/search.module';
import { JobsBudgetVacanciesComponent } from './components/jobs-budget-vacancies/jobs-budget-vacancies.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';

@NgModule({
	declarations: [JobsBudgetVacanciesComponent],
	imports: [CommonModule, SearchModule, SharedModule, ManPowerPlanModule, NgbModule],
})
export class JobsBudgetVacanciesModule {}

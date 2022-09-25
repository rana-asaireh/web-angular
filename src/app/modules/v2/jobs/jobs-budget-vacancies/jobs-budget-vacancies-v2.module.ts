import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { JobsBudgetVacanciesComponent } from './components/jobs-budget-vacancies/jobs-budget-vacancies.component';
import { ManPowerPlanModule } from 'src/app/modules/admin/man-power-plan/man-power-plan.module';

@NgModule({
	declarations: [JobsBudgetVacanciesComponent],
	imports: [CommonModule, SearchV2Module, SharedModule, ManPowerPlanModule, NgbModule],
})
export class JobsBudgetVacanciesV2Module {}

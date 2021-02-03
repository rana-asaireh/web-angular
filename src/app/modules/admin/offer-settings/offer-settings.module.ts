import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { OfferSettingsRoutingModule } from './offer-settings-routing.module';
import { SubmitOfferLetterComponent } from './offer-letter/submit-offer-letter/submit-offer-letter.component';
import { SubmitOfferLetterFormComponent } from './offer-letter/submit-offer-letter/submit-offer-letter-form/submit-offer-letter-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OfferLettersListComponent } from './offer-letter/offer-letters-list/offer-letters-list.component';
import { SalaryScaleStructureComponent } from './salary-scale/salary-scale-structure/salary-scale-structure.component';
import { InternalBenchmarkingComponent } from './salary-scale/internal-benchmarking/internal-benchmarking.component';
import { SalaryRangeComponent } from './salary-scale/salary-range/salary-range.component';
import { InternalBenchmarkingTableComponent } from './salary-scale/internal-benchmarking/internal-benchmarking-table/internal-benchmarking-table.component';
import { SalaryRangeTableComponent } from './salary-scale/salary-range/salary-range-table/salary-range-table.component';
import { SalaryScaleComponent } from './salary-scale/salary-scale/salary-scale.component';
import { SubmitSalaryStructureFormComponent } from './salary-scale/salary-scale-structure/submit-salary-structure-form/submit-salary-structure-form.component';
import { SubmitSalaryRangeComponent } from './salary-scale/salary-range/submit-salary-range/submit-salary-range.component';
import { SubmitSalaryRangeFormComponent } from './salary-scale/salary-range/submit-salary-range-form/submit-salary-range-form.component';

@NgModule({
	declarations: [
		OfferLettersListComponent,
		SubmitOfferLetterComponent,
		SubmitOfferLetterFormComponent,
		SalaryScaleStructureComponent,
		InternalBenchmarkingComponent,
		SalaryRangeComponent,
		InternalBenchmarkingTableComponent,
		SalaryRangeTableComponent,
		SalaryScaleComponent,
		SubmitSalaryStructureFormComponent,
		SubmitSalaryRangeComponent,
		SubmitSalaryRangeFormComponent,
	],
	imports: [CommonModule, SharedModule, OfferSettingsRoutingModule, ReactiveFormsModule],
})
export class OfferSettingsModule {}

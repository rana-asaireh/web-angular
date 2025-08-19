import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { OfferSettingsRoutingModule } from './offer-settings-routing.module';
import { SubmitOfferLetterComponent } from './offer-letters-list/submit-offer-letter/submit-offer-letter.component';
import { SubmitOfferLetterFormComponent } from './offer-letters-list/submit-offer-letter-form/submit-offer-letter-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OfferLettersListComponent } from './offer-letters-list/offer-letters-list.component';
import { SalaryScaleStructureComponent } from './salary-scale/salary-scale-structure/salary-scale-structure.component';
import { InternalBenchmarkingComponent } from './salary-scale/internal-benchmarking/internal-benchmarking.component';
import { SalaryRangeComponent } from './salary-scale/salary-range/salary-range.component';
import { InternalBenchmarkingTableComponent } from './salary-scale/internal-benchmarking/internal-benchmarking-table/internal-benchmarking-table.component';
import { SalaryRangeTableComponent } from './salary-scale/salary-range/salary-range-table/salary-range-table.component';
import { SubmitSalaryStructureFormComponent } from './salary-scale/salary-scale-structure/submit-salary-structure-form/submit-salary-structure-form.component';
import { SubmitSalaryRangeComponent } from './salary-scale/salary-range/submit-salary-range/submit-salary-range.component';
import { SubmitSalaryRangeFormComponent } from './salary-scale/salary-range/submit-salary-range-form/submit-salary-range-form.component';
import { SalaryScaleUnitsSubmitComponent } from './salary-scale/salary-scale-structure/salary-scale-units/salary-scale-units-submit/salary-scale-units-submit.component';
import { SalaryScaleUnitsSubmitFormComponent } from './salary-scale/salary-scale-structure/salary-scale-units/salary-scale-units-submit/salary-scale-units-submit-form/salary-scale-units-submit-form.component';
import { OfferLetterPreviewComponent } from './offer-letters-list/offer-letter-preview/offer-letter-preview.component';
import { OfferRequisitionComponent } from './offer-requisition/offer-requisition/offer-requisition.component';
import { OfferRequisitionOrgModalComponent } from './offer-requisition/offer-requisition/offer-requisition-org-modal/offer-requisition-org-modal.component';
import { OfferRequisitionSubmitComponent } from './offer-requisition/offer-requisition-submit/offer-requisition-submit.component';
import { OfferRequisitionSubmitFormComponent } from './offer-requisition/offer-requisition-submit/offer-requisition-submit-form/offer-requisition-submit-form.component';
import { SalaryScaleUnitsComponent } from './salary-scale/salary-scale-structure/salary-scale-units/salary-scale-units.component';
import { SalaryBenefitsComponent } from './salary-scale/salary-benefits/salary-benefits.component';
import { BenefitsMainInputsComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits-form/benefits-main-inputs/benefits-main-inputs.component';
import { MainBenefitItemsFormComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits-form/main-benefit-items-form/main-benefit-items-form.component';
import { SubBenefitItemFormComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits-form/main-benefit-items-form/sub-benefit-item-form/sub-benefit-item-form.component';
import { SubmitSalaryBenefitsComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits.component';
import { SubmitSalaryBenefitsFormComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits-form/submit-salary-benefits-form.component';
import { SalaryBenefitsListComponent } from './salary-scale/salary-benefits/salary-benefits-list/salary-benefits-list.component';
import { BenefitTypeModalComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits-form/main-benefit-items-form/benefit-type-modal/benefit-type-modal.component';
import { NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { MainBenefitItemFormComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits-form/main-benefit-items-form/main-benefit-item-form/main-benefit-item-form.component';
import { OfferLettersItemComponent } from './offer-letters-list/offer-letters-item/offer-letters-item.component';
import { OfferLetterPreviewModalComponent } from './offer-letters-list/offer-letter-preview-modal/offer-letter-preview-modal.component';
import { offerRequisitionCardComponent } from './offer-requisition/offer-requisition/offer-requisition-card/offer-requisition-card.component';
import { SearchV2Module } from '@v2/search/search-v2.module';
import { TrailingZerosPipe } from '@shared/pipes/trailing-zeros.pipe';
import { JobBenefitsDeductionSectionComponent } from './salary-scale/salary-benefits/salary-benefits-list/benefits-deductions/benefits-deductions.component';
import { SalaryPositionModalComponent } from './salary-scale/salary-range/salary-position-modal/salary-position-modal.component';

@NgModule({
	exports: [offerRequisitionCardComponent],
	declarations: [
		OfferLettersListComponent,
		OfferLettersItemComponent,
		OfferLetterPreviewModalComponent,
		SubmitOfferLetterComponent,
		SubmitOfferLetterFormComponent,
		SalaryScaleStructureComponent,
		InternalBenchmarkingComponent,
		SalaryRangeComponent,
		InternalBenchmarkingTableComponent,
		SalaryRangeTableComponent,
		SubmitSalaryStructureFormComponent,
		SubmitSalaryRangeComponent,
		SubmitSalaryRangeFormComponent,
		SalaryScaleUnitsComponent,
		SalaryScaleUnitsSubmitComponent,
		SalaryScaleUnitsSubmitFormComponent,
		OfferLetterPreviewComponent,
		OfferRequisitionComponent,
		OfferRequisitionOrgModalComponent,
		OfferRequisitionSubmitComponent,
		OfferRequisitionSubmitFormComponent,
		SalaryScaleUnitsComponent,
		SalaryBenefitsComponent,
		BenefitsMainInputsComponent,
		MainBenefitItemsFormComponent,
		SubBenefitItemFormComponent,
		SubmitSalaryBenefitsComponent,
		SubmitSalaryBenefitsFormComponent,
		SalaryBenefitsListComponent,
		BenefitTypeModalComponent,
		MainBenefitItemFormComponent,
		offerRequisitionCardComponent,
		JobBenefitsDeductionSectionComponent,
		SalaryPositionModalComponent,
	],
	imports: [
		CommonModule,
		SharedModule,
		OfferSettingsRoutingModule,
		ReactiveFormsModule,
		NgbNavModule,
		SearchV2Module,
		NgbTooltipModule,
	],
	providers: [TrailingZerosPipe],
})
export class OfferSettingsModule {}

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './offer-letter/guards/create.guard';
import { UpdateGuard } from './offer-letter/guards/update.guard';
import { OfferLettersListComponent } from './offer-letters-list/offer-letters-list.component';
import { SubmitOfferLetterComponent } from './offer-letters-list/submit-offer-letter/submit-offer-letter.component';
import { SalaryScaleStructureComponent } from './salary-scale/salary-scale-structure/salary-scale-structure.component';
import { UpdateSalaryScaleGuard } from './salary-scale/salary-scale-structure/guards/update.guard';
import { OfferRequisitionComponent } from './offer-requisition/offer-requisition/offer-requisition.component';
import { OfferRequisitionSubmitComponent } from './offer-requisition/offer-requisition-submit/offer-requisition-submit.component';
import { SharedModule } from '@shared/shared.module';
import { SalaryScaleUnitsComponent } from './salary-scale/salary-scale-structure/salary-scale-units/salary-scale-units.component';
import { InternalBenchmarkingComponent } from './salary-scale/internal-benchmarking/internal-benchmarking.component';
import { SalaryRangeComponent } from './salary-scale/salary-range/salary-range.component';
import { OfferLetterListGuard } from './offer-letter/guards/list.guard';
import { OfferRequisitionCreateGuard } from './offer-requisition/guards/create.guard';
import { InternalBenchmarkListGuard } from './salary-scale/guards/internal-benchmark-list.guard';
import { SalaryRangeListGuard } from './salary-scale/guards/salary-range-list.guard';
import { SalaryScaleUnitsListGuard } from './salary-scale/guards/salary-scale-units-list.guard';
import { SubmitSalaryBenefitsComponent } from './salary-scale/salary-benefits/submit-salary-benefits/submit-salary-benefits.component';
import { SalaryBenefitsListComponent } from './salary-scale/salary-benefits/salary-benefits-list/salary-benefits-list.component';
import { SalaryBenefitsListGuard } from './salary-scale/salary-benefits/guards/salary-benefits-list.guard';
import { SalaryBenefitsUpdateGuard } from './salary-scale/salary-benefits/guards/salary-benefits-update.guard';
import { SalaryBenefitsCreateGuard } from './salary-scale/salary-benefits/guards/salary-benefits-create.guard';
import { RoutingDocListGuard } from './routing-docs/guards/list.guard';
import { RoutingDocCreateGuard } from './routing-docs/guards/routing-doc-create.guard';
import { RoutingDocUpdateGuard } from './routing-docs/guards/routing-doc-update.guard';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: 'offer-letter',
		component: OfferLettersListComponent,
		canActivate: [OfferLetterListGuard, NewVersionNavigationGuard],
		data: { type: OFFER_LETTER_TYPES.OFFER_LETTER },
	},
	{
		path: 'offer-letter/create',
		component: SubmitOfferLetterComponent,
		canActivate: [CreateGuard],
		data: { type: OFFER_LETTER_TYPES.OFFER_LETTER },
	},
	{
		path: 'offer-letter/update/:id',
		component: SubmitOfferLetterComponent,
		canActivate: [UpdateGuard],
		data: { type: OFFER_LETTER_TYPES.OFFER_LETTER },
	},
	{
		path: 'routing-docs',
		component: OfferLettersListComponent,
		canActivate: [RoutingDocListGuard, NewVersionNavigationGuard],
		data: { type: OFFER_LETTER_TYPES.ROUTING_DOCS },
	},
	{
		path: 'routing-docs/create',
		component: SubmitOfferLetterComponent,
		canActivate: [RoutingDocCreateGuard],
		data: { type: OFFER_LETTER_TYPES.ROUTING_DOCS },
	},
	{
		path: 'routing-docs/update/:id',
		component: SubmitOfferLetterComponent,
		canActivate: [RoutingDocUpdateGuard],
		data: { type: OFFER_LETTER_TYPES.ROUTING_DOCS },
	},
	{
		path: 'salary-scale/units',
		component: SalaryScaleUnitsComponent,
		canActivate: [SalaryScaleUnitsListGuard, NewVersionNavigationGuard],
	},
	{
		path: 'salary-scale/structure',
		component: SalaryScaleStructureComponent,
		canActivate: [UpdateSalaryScaleGuard, NewVersionNavigationGuard],
	},
	{
		path: 'salary-scale/internal-benchmarking',
		component: InternalBenchmarkingComponent,
		canActivate: [InternalBenchmarkListGuard],
	},
	{
		path: 'salary-scale/salary-range',
		component: SalaryRangeComponent,
		canActivate: [SalaryRangeListGuard, NewVersionNavigationGuard],
	},
	{ path: 'salary-scale/benefits', component: SalaryBenefitsListComponent, canActivate: [SalaryBenefitsListGuard] },
	{
		path: 'salary-scale/benefits/submit',
		component: SubmitSalaryBenefitsComponent,
		canActivate: [SalaryBenefitsCreateGuard],
	},
	{
		path: 'salary-scale/benefits/submit/:id',
		component: SubmitSalaryBenefitsComponent,
		canActivate: [SalaryBenefitsUpdateGuard],
	},
	{
		path: 'offer-requisition',
		component: OfferRequisitionComponent,
		canActivate: [OfferRequisitionCreateGuard, NewVersionNavigationGuard],
	},
	{
		path: 'offer-requisition/:type',
		component: OfferRequisitionSubmitComponent,
		canActivate: [OfferRequisitionCreateGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes), SharedModule],
	exports: [RouterModule],
})
export class OfferSettingsRoutingModule {}

import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './offer-letter/guards/create.guard';
import { UpdateGuard } from './offer-letter/guards/update.guard';
import { OfferLettersListComponent } from './offer-letter/offer-letters-list/offer-letters-list.component';
import { SubmitOfferLetterComponent } from './offer-letter/submit-offer-letter/submit-offer-letter.component';
import { SalaryScaleStructureComponent } from './salary-scale/salary-scale-structure/salary-scale-structure.component';
import { UpdateSalaryScaleGuard } from './salary-scale/salary-scale-structure/guards/update.guard';
import { OfferRequisitionComponent } from './offer-requisition/offer-requisition/offer-requisition.component';
import { OfferRequisitionSubmitComponent } from './offer-requisition/offer-requisition-submit/offer-requisition-submit.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { SalaryScaleUnitsComponent } from './salary-scale/salary-scale-structure/salary-scale-units/salary-scale-units.component';
import { InternalBenchmarkingComponent } from './salary-scale/internal-benchmarking/internal-benchmarking.component';
import { SalaryRangeComponent } from './salary-scale/salary-range/salary-range.component';

const routes: Routes = [
	{ path: 'offer-letter', component: OfferLettersListComponent },
	{ path: 'offer-letter/create', component: SubmitOfferLetterComponent, canActivate: [CreateGuard] },
	{ path: 'offer-letter/update/:id', component: SubmitOfferLetterComponent, canActivate: [UpdateGuard] },
	{ path: 'salary-scale/structure', component: SalaryScaleStructureComponent },
	{ path: 'salary-scale/units', component: SalaryScaleUnitsComponent },
	{ path: 'salary-scale/structure', component: SalaryScaleStructureComponent, canActivate: [UpdateSalaryScaleGuard] },
	{ path: 'salary-scale/internal-benchmarking', component: InternalBenchmarkingComponent },
	{ path: 'salary-scale/salary-range', component: SalaryRangeComponent },
	{ path: 'offer-requisition', component: OfferRequisitionComponent },
	{ path: 'offer-requisition/:type', component: OfferRequisitionSubmitComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes), SharedModule],
	exports: [RouterModule],
})
export class OfferSettingsRoutingModule {}

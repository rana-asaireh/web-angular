import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubmitOfferLetterComponent } from './submit-offer-letter/submit-offer-letter.component';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';

const routes: Routes = [
	{ path: '', component: SubmitOfferLetterComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: SubmitOfferLetterComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OfferLetterRoutingModule {}

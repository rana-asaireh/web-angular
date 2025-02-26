import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShareWithClientModalComponent } from './_lib/components/share-with-client-modal/share-with-client-modal.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [ShareWithClientModalComponent],
	imports: [CommonModule, SharedModule],
})
export class CompanyModule {}

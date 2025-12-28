import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { CcStakeholderComponent } from './components/cc-stakeholder/cc-stakeholder.component';
import { BccStakeholderComponent } from './components/bcc-stakeholder/bcc-stakeholder.component';

const components = [CcStakeholderComponent, BccStakeholderComponent];

@NgModule({
	declarations: components,
	imports: [CommonModule, SharedModule],
	exports: components,
})
export class CcStakeholderModule {}

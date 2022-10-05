import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HyrComponentsModule } from './hyr-components/hyr-components.module';
import { HyrFormsModule } from './hyr-forms/hyr-forms.module';
import { HyrLayoutModule } from './hyr-layout/hyr-layout.module';

@NgModule({
	declarations: [],
	imports: [CommonModule, HyrComponentsModule, HyrFormsModule, HyrLayoutModule],
})
export class HyrUiModule {}

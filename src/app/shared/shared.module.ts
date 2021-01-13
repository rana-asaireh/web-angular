import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { BtnSpinnerComponent } from './components/spinners/btn-spinner/btn-spinner.component';
import {
	TextareaComponent,
	TextBoxComponent,
	DropdownComponent,
	RadioComponent,
	CheckboxComponent,
	DatepickerComponent,
	ButtonComponent,
	FormInputComponent,
} from './components/form-inputs';

import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from './components/header/header.component';
import { TranslateModule } from '@ngx-translate/core';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { LogoComponent } from './components/logo/logo.component';
import { UserCardComponent } from './components/user-card/user-card.component';
import { FullNamePipe } from './pipes/full-name.pipe';

const components = [
	TextBoxComponent,
	DropdownComponent,
	RadioComponent,
	CheckboxComponent,
	TextareaComponent,
	DatepickerComponent,
	ButtonComponent,
	FormInputComponent,
	BtnSpinnerComponent,
	HeaderComponent,
	LogoComponent,
	UserCardComponent,
	FooterComponent,
	LogoComponent,
	FullNamePipe,
];

@NgModule({
	declarations: components,
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		NgbDatepickerModule,
		NgSelectModule,
		HttpClientModule,
		TranslateModule,
	],
	exports: [...components, HeaderComponent, TranslateModule],
})
export class SharedModule {}

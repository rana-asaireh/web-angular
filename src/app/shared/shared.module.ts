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
import { CreateTranslateLoader } from './services/create-translate-loader.service';
import { HttpClient, HttpClientModule } from '@angular/common/http';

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
	FooterComponent,
	HeaderComponent,
];

@NgModule({
	declarations: components,
	imports: [
		HttpClientModule,
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		NgbDatepickerModule,
		NgSelectModule,
		TranslateModule,
	],
	exports: [FormInputComponent, ButtonComponent, TranslateModule],
})
export class SharedModule {}

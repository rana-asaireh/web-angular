import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
	NgbActiveModal,
	NgbAlert,
	NgbDatepickerModule,
	NgbModule,
	NgbAccordionModule,
} from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslateModule } from '@ngx-translate/core';
import { FilePickerModule } from 'ngx-awesome-uploader';
import { DndModule } from 'ngx-drag-drop';
import { AlertComponent } from './components/alert/alert.component';
import { ArrowStepperComponent } from './components/arrow-stepper/arrow-stepper.component';
import { FooterComponent } from './components/footer/footer.component';
import { CKEditorModule } from '@ckeditor/ckeditor5-angular';
import {
	ButtonComponent,
	CheckboxComponent,
	CounterComponent,
	DatepickerComponent,
	TimePickerComponent,
	DropdownComponent,
	FileUploadComponent,
	FormInputComponent,
	RadioComponent,
	TextareaComponent,
	TextBoxComponent,
} from './components/form-inputs';
import { PhoneInputComponent } from './components/form-inputs/components/phone-input';
import { HeaderComponent } from './components/header/header.component';
import { LeftNavChildComponent } from './components/left-nav/left-nav-child/left-nav-child.component';
import { LeftNavComponent } from './components/left-nav/left-nav.component';
import { LettersSelectorComponent } from './components/letters-selector/letters-selector.component';
import { ListCardComponent } from './components/list-card/list-card.component';
import { LogoComponent } from './components/logo/logo.component';
import { ModalComponent } from './components/modal/modal.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { BtnSpinnerComponent } from './components/spinners/btn-spinner/btn-spinner.component';
import { SpinnerComponent } from './components/spinners/spinner/spinner.component';
import { ToastsContainerComponent } from './components/toast/toast.component';
import { UserCardComponent } from './components/user-card/user-card.component';
import { FullNamePipe } from './pipes/full-name.pipe';
import { BoxCardComponent } from './components/box-card/box-card.component';
import { EditorComponent } from './components/editor/editor.component';
import { ColoredArrowStepperComponent } from './components/colored-arrow-stepper/colored-arrow-stepper.component';
import { WizardNumberComponent } from './components/wizard-number/wizard-number.component';
import { DegreeLevelComponent } from './components/degree-level/degree-level.component';
import { AgePipe } from './pipes/age.pipe';
import { PeriodPipe } from './pipes/period.pipe';
import { LeftSideFilterComponent } from './components/left-side-filter/left-side-filter.component';
import { JobPostAccordionContentComponent } from './components/left-side-filter/job-post-accordion-content/job-post-accordion-content.component';
import { IntlTelInputNgModule } from 'intl-tel-input-ng';
import { CircleProgressBarComponent } from './components/circle-progress-bar/circle-progress-bar.component';
import { RatingComponent } from './components/rating/rating.component';
import { SliderRangeComponent } from './components/slider-range/slider-range.component';
import { AnalysisBarsComponent } from './components/analysis-bars/analysis-bars.component';
import { StairsChartComponent } from './components/stairs-chart/stairs-chart.component';
import { ReverseArrayPipe } from './pipes/reverse-array.pipe';
import { NoResultsFoundComponent } from './components/no-results-found/no-results-found.component';
import { InfoCardComponent } from './components/charts/info-card/info-card.component';
import { InfoCardListComponent } from './components/charts/info-card-list/info-card-list.component';
import { BoxInfoComponent } from './components/charts/box-info/box-info.component';
import { VerticalBarsComponent } from './components/charts/vertical-bars/vertical-bars.component';

const components = [
	TextBoxComponent,
	DropdownComponent,
	RadioComponent,
	CheckboxComponent,
	TextareaComponent,
	DatepickerComponent,
	TimePickerComponent,
	ButtonComponent,
	FormInputComponent,
	BtnSpinnerComponent,
	HeaderComponent,
	LogoComponent,
	ModalComponent,
	AlertComponent,
	SpinnerComponent,
	UserCardComponent,
	FooterComponent,
	FullNamePipe,
	LeftNavComponent,
	FileUploadComponent,
	CounterComponent,
	LeftNavChildComponent,
	PaginationComponent,
	SearchBarComponent,
	PhoneInputComponent,
	ListCardComponent,
	LettersSelectorComponent,
	ToastsContainerComponent,
	ArrowStepperComponent,
	BoxCardComponent,
	EditorComponent,
	HeaderComponent,
	AgePipe,
	PeriodPipe,
	ColoredArrowStepperComponent,
	AgePipe,
	LeftSideFilterComponent,
	JobPostAccordionContentComponent,
	WizardNumberComponent,
	DegreeLevelComponent,
	CircleProgressBarComponent,
	RatingComponent,
	CircleProgressBarComponent,
	SliderRangeComponent,
	AnalysisBarsComponent,
	StairsChartComponent,
	ReverseArrayPipe,
	NoResultsFoundComponent,
];

@NgModule({
	declarations: [components, InfoCardComponent, InfoCardListComponent, BoxInfoComponent, VerticalBarsComponent],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		NgbDatepickerModule,
		NgbAccordionModule,
		NgSelectModule,
		TranslateModule,
		NgbModule,
		FilePickerModule,
		RouterModule,
		DndModule,
		CKEditorModule,
		IntlTelInputNgModule.forRoot(),
	],
	providers: [NgbActiveModal, NgbAlert, FullNamePipe, ReverseArrayPipe],
	exports: [...components, TranslateModule, InfoCardComponent, InfoCardListComponent],
})
export class SharedModule {}

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitSalaryStructureFormComponent } from './submit-salary-structure-form.component';
import { HttpClientModule } from '@angular/common/http';
import { SharedModule } from '../../../../../../shared/shared.module';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslateTestingModule } from 'ngx-translate-testing';

describe('SubmitSalaryStructureFormComponent', () => {
	let component: SubmitSalaryStructureFormComponent;
	let fixture: ComponentFixture<SubmitSalaryStructureFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitSalaryStructureFormComponent],
			imports: [
				HttpClientModule,
				SharedModule,
				RouterTestingModule,
				TranslateTestingModule.withTranslations('en', require('src/assets/i18n/en.json')),
			],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitSalaryStructureFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

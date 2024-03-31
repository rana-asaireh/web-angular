import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportApplicationModalFormComponent } from './export-application-modal-form.component';

describe('GenerateReportModalFormComponent', () => {
	let component: ExportApplicationModalFormComponent;
	let fixture: ComponentFixture<ExportApplicationModalFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExportApplicationModalFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExportApplicationModalFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

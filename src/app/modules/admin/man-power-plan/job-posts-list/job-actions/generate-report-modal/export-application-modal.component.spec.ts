import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportApplicationModalComponent } from './export-application-modal.component';

describe('GenerateReportModalComponent', () => {
	let component: ExportApplicationModalComponent;
	let fixture: ComponentFixture<ExportApplicationModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExportApplicationModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExportApplicationModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

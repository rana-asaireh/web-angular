import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobExportableFieldsComponent } from './job-exportable-fields.component';

describe('JobExportableFieldsComponent', () => {
	let component: JobExportableFieldsComponent;
	let fixture: ComponentFixture<JobExportableFieldsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobExportableFieldsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobExportableFieldsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

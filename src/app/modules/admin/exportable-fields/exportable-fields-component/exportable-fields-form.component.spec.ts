import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExportableFieldsComponent } from './exportable-fields.component';

describe('JobExportableFieldsComponent', () => {
	let component: ExportableFieldsComponent;
	let fixture: ComponentFixture<ExportableFieldsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExportableFieldsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExportableFieldsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

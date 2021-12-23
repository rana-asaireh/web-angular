import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportableFieldCardComponent } from './exportable-field-card.component';

describe('ExportableFieldCardComponent', () => {
	let component: ExportableFieldCardComponent;
	let fixture: ComponentFixture<ExportableFieldCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExportableFieldCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExportableFieldCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

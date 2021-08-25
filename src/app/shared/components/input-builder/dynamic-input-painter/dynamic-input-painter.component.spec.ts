import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicInputPainterComponent } from './dynamic-input-painter.component';

describe('DynamicInputPainterComponent', () => {
	let component: DynamicInputPainterComponent;
	let fixture: ComponentFixture<DynamicInputPainterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DynamicInputPainterComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DynamicInputPainterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DropdownValuesRendererComponent } from './dropdown-values-renderer.component';

describe('DropdownValuesRendererComponent', () => {
	let component: DropdownValuesRendererComponent;
	let fixture: ComponentFixture<DropdownValuesRendererComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DropdownValuesRendererComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DropdownValuesRendererComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

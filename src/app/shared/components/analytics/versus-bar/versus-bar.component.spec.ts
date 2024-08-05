import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VersusBarComponent } from './versus-bar.component';

describe('VersusBarComponent', () => {
	let component: VersusBarComponent;
	let fixture: ComponentFixture<VersusBarComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VersusBarComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VersusBarComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

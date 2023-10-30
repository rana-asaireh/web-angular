import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KabiGdpProgramComponent } from './kabi-gdp-program.component';

describe('KabiGdpProgramComponent', () => {
	let component: KabiGdpProgramComponent;
	let fixture: ComponentFixture<KabiGdpProgramComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [KabiGdpProgramComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(KabiGdpProgramComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});

import { UserData } from '@shared/models/user.model';

export enum NafathLoginStatus {
	WAITING = 'WAITING',
	REJECTED = 'REJECTED',
	EXPIRED = 'EXPIRED',
	COMPLETED = 'COMPLETED',
}

export interface NafathLoginResponseDto {
	status: NafathLoginStatus;
	login_response?: UserData;
}

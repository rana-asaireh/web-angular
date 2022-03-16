import { HttpErrorResponse } from '@angular/common/http';

export interface Error {
	msg: string;
	param: string;
	location: string;
}
export interface ErrorWrapper {
	message: string;
	error: string;
	status: number;
}

export interface ErrorResponse extends HttpErrorResponse {
	message: string;
	error: { errors: Error[]; error?: ErrorWrapper };
	status_code: number;
}

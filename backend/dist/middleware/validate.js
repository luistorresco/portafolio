import { ZodError } from 'zod';
export const validateRequest = (schema) => {
    return async (req, res, next) => {
        try {
            await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            });
            next();
        }
        catch (error) {
            if (error instanceof ZodError) {
                res.status(400).json({
                    status: 'error',
                    message: 'Error de validación de datos',
                    errors: error.errors.map((err) => ({
                        field: err.path.join('.').replace(/^body\./, ''),
                        message: err.message,
                    })),
                });
                return;
            }
            res.status(500).json({ status: 'error', message: 'Internal Server Error' });
        }
    };
};

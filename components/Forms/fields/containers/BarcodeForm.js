import React, {useEffect, useRef, useState} from 'react';
import {Alert, Button, Form, Col, Input} from "antd";
import {post} from "../../../../utils/api";

// Temporarily hidden while the barcode generation workflow is reviewed.
const barcodeGenerationEnabled = false;

export const BarcodeForm = ({form, readOnly, formLoading, onGeneratingChange}) => {
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState(undefined);
  const [reservation, setReservation] = useState(undefined);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const reservationExpired = remainingSeconds === 0;
  const generationInProgress = useRef(false);

  useEffect(() => {
    if (!reservation) {
      setRemainingSeconds(0);
      return;
    }
    let timer;
    const updateCountdown = () => {
      const remaining = Math.max(0, reservation.expiresAt - Date.now());
      setRemainingSeconds(Math.ceil(remaining / 1000));
      if (remaining > 0) {
        timer = setTimeout(updateCountdown, Math.min(1000, remaining));
      } else if (form.getFieldValue('barcode_reservation_token') === reservation.token) {
        form.setFieldsValue({
          barcode: '',
          barcode_repeat: '',
          barcode_reservation_token: undefined,
        });
      }
    };
    updateCountdown();
    return () => clearTimeout(timer);
  }, [form, reservation]);

  const clearReservation = () => {
    form.setFieldsValue({barcode_reservation_token: undefined});
    setReservation(undefined);
  };

  const generateBarcode = async () => {
    if (generationInProgress.current) return;
    generationInProgress.current = true;
    setGenerating(true);
    onGeneratingChange?.(true);
    setGenerationError(undefined);
    try {
      const {data} = await post('/v1/container/barcode/reserve/', {
        barcode_reservation_token: form.getFieldValue('barcode_reservation_token'),
      });
      form.setFieldsValue({
        barcode: data.barcode,
        barcode_repeat: data.barcode,
        barcode_reservation_token: data.barcode_reservation_token,
      });
      const expiresAt = Date.parse(data.barcode_reservation_expires_at);
      setRemainingSeconds(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
      setReservation({
        barcode: data.barcode,
        token: data.barcode_reservation_token,
        expiresAt,
      });
    } catch (error) {
      setGenerationError(error.response?.data?.detail || 'Could not generate a barcode. Please try again.');
    } finally {
      generationInProgress.current = false;
      setGenerating(false);
      onGeneratingChange?.(false);
    }
  };

  return (
    <React.Fragment>
      <Col xs={24} style={{textAlign: 'center'}}>
        <img src={'/images/barcode.png'} alt="Logo" style={{width: '50%'}} />
      </Col>
      {barcodeGenerationEnabled && !readOnly && <Col xs={24}>
        <Form.Item>
          <Button htmlType="button" onClick={generateBarcode} loading={generating} disabled={formLoading}>
            Generate next barcode
          </Button>
          <div role="status" style={{marginTop: '8px'}}>
            {generating ? 'Generating barcode…' : reservation && (
              reservationExpired
                ? 'Barcode reservation expired. Generate a barcode again before saving.'
                : `Reserved barcode: ${reservation.barcode}`
            )}
          </div>
          {!generating && reservation && !reservationExpired && (
            <div role="timer" aria-live="off" aria-label="Barcode reservation time remaining">
              Valid for {remainingSeconds} {remainingSeconds === 1 ? 'second' : 'seconds'}
            </div>
          )}
        </Form.Item>
        {generationError && <Alert type="error" showIcon message={generationError} style={{marginBottom: '16px'}} />}
      </Col>}
      <Form.Item name="barcode_reservation_token" hidden>
        <Input type="hidden" />
      </Form.Item>
      <Col xs={24}>
        <Form.Item label="Barcode" name="barcode" required rules={[
          {required: true},
          {
            validator() {
              if (form.getFieldValue('barcode_reservation_token') && reservation && Date.now() >= reservation.expiresAt) {
                return Promise.reject(new Error('Your barcode reservation expired. Generate a barcode again.'));
              }
              return Promise.resolve();
            },
          },
        ]}>
          <Input disabled={readOnly || generating} onChange={clearReservation} autoCorrect="off" autoCapitalize="none" spellCheck={false}/>
        </Form.Item>
      </Col>
      <Col xs={24}>
        <Form.Item
          label="Barcode (Repeat)"
          name="barcode_repeat"
          dependencies={['barcode']}
          required
          rules={
            [
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('barcode') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('The two barcodes that you entered do not match!'));
                },
              })
            ]
          }>
          <Input disabled={readOnly || generating} autoCorrect="off" autoCapitalize="none" spellCheck={false}/>
        </Form.Item>
      </Col>
    </React.Fragment>
  )
};


CREATE OR REPLACE FUNCTION public.confirm_fully_discounted_registration()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.registrations r
  SET payment_status = 'free'
  FROM public.distances d
  WHERE r.id = NEW.registration_id
    AND r.user_id = NEW.user_id
    AND r.event_id = NEW.event_id
    AND d.id = r.distance_id AND d.event_id = r.event_id
    AND r.payment_status IN ('pending', 'failed')
    AND d.price > 0
    AND (SELECT COALESCE(SUM(p.discount_amount), 0)
         FROM public.promo_code_redemptions p
         WHERE p.registration_id = r.id AND p.user_id = r.user_id AND p.event_id = r.event_id) >= d.price;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.confirm_fully_discounted_registration() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER confirm_fully_discounted_registration_after_promo
AFTER INSERT ON public.promo_code_redemptions
FOR EACH ROW EXECUTE FUNCTION public.confirm_fully_discounted_registration();